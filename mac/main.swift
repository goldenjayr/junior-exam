import AppKit
import CoreAudio
import ServiceManagement
import UniformTypeIdentifiers
import WebKit

/// Where "Understand this" and glossary links go. The popup itself never needs the network.
let site = URL(string: "https://junior-exam.goldenjayr.workers.dev")!

/// Serves the bundled web page. file:// would block its module scripts.
final class Assets: NSObject, WKURLSchemeHandler {
    let root = Bundle.main.resourceURL!.appendingPathComponent("web").standardizedFileURL

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let url = task.request.url!
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
            return task.didFailWithError(URLError(.fileDoesNotExist))
        }
        let type = UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": type])!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/// Untitled panels refuse the keyboard by default.
final class Popup: NSPanel {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}

func screenIsLocked() -> Bool {
    let session = CGSessionCopyCurrentDictionary() as? [String: Any]
    return session?["CGSSessionScreenIsLocked"] as? Bool ?? false
}

func secondsSince(_ type: CGEventType) -> Double {
    CGEventSource.secondsSinceLastEventType(.combinedSessionState, eventType: type)
}

/// A call is one app both listening and playing sound. The microphone alone proves nothing:
/// "Hey Siri" and some menu bar apps keep it on all day, which would silence every question.
/// ponytail: dictation only listens, so it doesn't count as a call; add it if popups interrupt it.
func onCall() -> Bool {
    func address(_ selector: AudioObjectPropertySelector) -> AudioObjectPropertyAddress {
        AudioObjectPropertyAddress(mSelector: selector, mScope: kAudioObjectPropertyScopeGlobal,
                                   mElement: kAudioObjectPropertyElementMain)
    }
    func isOn(_ process: AudioObjectID, _ selector: AudioObjectPropertySelector) -> Bool {
        var target = address(selector), value = UInt32(0), size = UInt32(MemoryLayout<UInt32>.size)
        return AudioObjectGetPropertyData(process, &target, 0, nil, &size, &value) == noErr && value != 0
    }
    func bundleID(_ process: AudioObjectID) -> String? {
        var target = address(kAudioProcessPropertyBundleID)
        var value: Unmanaged<CFString>?, size = UInt32(MemoryLayout<Unmanaged<CFString>?>.size)
        guard AudioObjectGetPropertyData(process, &target, 0, nil, &size, &value) == noErr else { return nil }
        return value?.takeRetainedValue() as String?
    }
    let system = AudioObjectID(kAudioObjectSystemObject)
    var list = address(kAudioHardwarePropertyProcessObjectList), size = UInt32(0)
    guard AudioObjectGetPropertyDataSize(system, &list, 0, nil, &size) == noErr, size > 0 else { return false }
    var processes = [AudioObjectID](repeating: 0, count: Int(size) / MemoryLayout<AudioObjectID>.size)
    guard AudioObjectGetPropertyData(system, &list, 0, nil, &size, &processes) == noErr else { return false }
    return processes.contains {
        isOn($0, kAudioProcessPropertyIsRunningInput) && isOn($0, kAudioProcessPropertyIsRunningOutput)
            && bundleID($0) != "com.apple.CoreSpeech"
    }
}

@MainActor
final class App: NSObject, NSApplicationDelegate, NSMenuDelegate, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    let width: CGFloat = 640
    let tick: TimeInterval = 2
    let defaults = UserDefaults.standard

    var panel: Popup!
    var web: WKWebView!
    var status: NSStatusItem!
    var ready = false
    var waiting: String?  // asked for before the page finished loading
    var opening = false

    /// Seconds of time at the Mac left before the next question.
    var remaining: Double = 0
    var lastStep = ProcessInfo.processInfo.systemUptime
    var range: ClosedRange<Double> = 75 * 60...165 * 60
    var skipCalls = true
    var pausedUntil: Date? {
        didSet {
            defaults.set(pausedUntil, forKey: "pausedUntil")
            updateIcon()
        }
    }

    func applicationDidFinishLaunching(_ note: Notification) {
        // Two copies would both pop up.
        let twins = NSRunningApplication.runningApplications(withBundleIdentifier: Bundle.main.bundleIdentifier!)
        if twins.count > 1 { return NSApp.terminate(nil) }

        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(Assets(), forURLScheme: "quizpop")
        config.userContentController.add(self, name: "app")
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: width, height: 600), configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.underPageBackgroundColor = .clear

        panel = Popup(contentRect: web.frame, styleMask: [.titled, .fullSizeContentView], backing: .buffered, defer: false)
        panel.title = "Quiz Pop"
        panel.titleVisibility = .hidden
        panel.titlebarAppearsTransparent = true
        panel.isReleasedWhenClosed = false
        panel.hidesOnDeactivate = false
        panel.level = .floating
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        panel.animationBehavior = .alertPanel
        panel.contentView = web

        status = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        status.menu = NSMenu()
        status.menu!.delegate = self
        installEditMenu()

        if let date = defaults.object(forKey: "pausedUntil") as? Date, date > Date() { pausedUntil = date }
        updateIcon()
        remaining = defaults.double(forKey: "remaining")
        if remaining <= 0 { reschedule() }

        web.load(URLRequest(url: URL(string: "quizpop://app/index.html")!))
        let timer = Timer(timeInterval: tick, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.step() }
        }
        timer.tolerance = 0.5
        RunLoop.main.add(timer, forMode: .common)
    }

    // MARK: Schedule

    func reschedule() {
        remaining = Double.random(in: range)
        defaults.set(remaining, forKey: "remaining")
    }

    /// Counts down while someone is at the Mac, then waits for a polite moment.
    func step() {
        // Measured, because macOS may delay ticks. This clock stops while the Mac sleeps.
        let now = ProcessInfo.processInfo.systemUptime
        let elapsed = now - lastStep
        lastStep = now
        if let until = pausedUntil {
            if until > Date() { return }
            pausedUntil = nil
        }
        // Reading or watching something run is still work, so a few quiet minutes count.
        let idle = secondsSince(CGEventType(rawValue: ~0)!)
        guard !panel.isVisible, !opening, !screenIsLocked(), idle < 5 * 60 else { return }
        if remaining > 0 {
            let minute = Int(remaining / 60)
            remaining -= elapsed
            if Int(remaining / 60) != minute { defaults.set(remaining, forKey: "remaining") }
            return
        }
        // Due: ask once you're clearly there.
        if idle > 60 { return }
        let midSentence = secondsSince(.keyDown) < 3
        if midSentence || NSEvent.pressedMouseButtons != 0 || (skipCalls && onCall()) { return }
        show("ask")
    }

    // MARK: Popup

    func show(_ view: String) {
        guard ready else { waiting = view; return }
        if !panel.isVisible { opening = true }
        tell("{show: '\(view)', login: \(SMAppService.mainApp.status == .enabled)}")
    }

    func tell(_ detail: String) {
        web.evaluateJavaScript("window.dispatchEvent(new CustomEvent('app', {detail: \(detail)}))")
    }

    func fit(_ height: CGFloat) {
        let cursor = NSEvent.mouseLocation
        let screen = panel.isVisible
            ? panel.screen
            : NSScreen.screens.first { $0.frame.contains(cursor) }
        let area = (screen ?? NSScreen.main ?? NSScreen.screens[0]).visibleFrame
        let h = min(max(height, 160), area.height * 0.88)
        // Keep the top edge still while the explanation grows downwards, unless it would leave the screen.
        var y = area.midY - h / 2
        if panel.isVisible { y = max(area.minY + 12, panel.frame.maxY - h) }
        let x = panel.isVisible ? panel.frame.minX : area.midX - width / 2
        panel.setFrame(NSRect(x: x, y: y, width: width, height: h), display: true)
        if opening {
            opening = false
            NSApp.activate(ignoringOtherApps: true)
            panel.makeKeyAndOrderFront(nil)
            panel.makeFirstResponder(web)
        }
    }

    func close() {
        opening = false
        panel.orderOut(nil)
        NSApp.hide(nil)  // hands the keyboard back to whatever you were doing
        // Opening it yourself, or its settings, doesn't restart the wait. It only keeps the next one from following too soon.
        if remaining > 0 { remaining = max(remaining, 15 * 60) } else { reschedule() }
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "config":
            guard let min = body["min"] as? Double, let max = body["max"] as? Double, min > 0, min <= max else { return }
            skipCalls = body["skipCalls"] as? Bool ?? true
            let next = min * 60...max * 60
            // Only a real change draws a new time, so opening the app doesn't restart the wait.
            if next != range || remaining > next.upperBound {
                let firstLoad = !ready
                range = next
                if !firstLoad || remaining > next.upperBound { reschedule() }
            }
        case "size":
            if let height = body["height"] as? Double, height > 0, panel.isVisible || opening { fit(height) }
        case "close":
            close()
        case "login":
            setLogin(body["on"] as? Bool ?? false)
        default:
            break
        }
    }

    func setLogin(_ on: Bool) {
        do {
            if on { try SMAppService.mainApp.register() } else { try SMAppService.mainApp.unregister() }
        } catch {
            NSLog("Quiz Pop: login item: \(error.localizedDescription)")
        }
        // macOS can hold a login item back until it's allowed in System Settings.
        if on && SMAppService.mainApp.status == .requiresApproval { SMAppService.openSystemSettingsLoginItems() }
        tell("{login: \(SMAppService.mainApp.status == .enabled)}")
    }

    // MARK: Web view

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        ready = true
        if let view = waiting { waiting = nil; show(view) }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        ready = false
        if panel.isVisible || opening { close() }
        webView.load(URLRequest(url: URL(string: "quizpop://app/index.html")!))
    }

    /// Links open on the site, in your browser.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let path = action.request.url?.path, let url = URL(string: path, relativeTo: site) {
            NSWorkspace.shared.open(url)
        }
        return nil
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        decisionHandler(action.targetFrame == nil || (url?.scheme == "quizpop" && url?.path == "/index.html") ? .allow : .cancel)
    }

    // MARK: Menu

    func updateIcon() {
        let paused = pausedUntil != nil
        let image = NSImage(systemSymbolName: paused ? "moon.zzz" : "questionmark.bubble",
                            accessibilityDescription: paused ? "Quiz Pop, paused" : "Quiz Pop")
        image?.isTemplate = true
        status?.button?.image = image
    }

    func menuNeedsUpdate(_ menu: NSMenu) {
        menu.removeAllItems()
        let line: String
        if let until = pausedUntil {
            let sameDay = Calendar.current.isDateInToday(until)
            line = "Paused until " + (sameDay ? until.formatted(date: .omitted, time: .shortened) : "tomorrow")
        } else if skipCalls && onCall() {
            line = "Staying quiet until your call ends"
        } else {
            line = "The next question is a surprise"
        }
        menu.addItem(withTitle: line, action: nil, keyEquivalent: "")
        menu.addItem(.separator())
        add(menu, "Ask me now", #selector(askNow))
        if pausedUntil == nil {
            add(menu, "Pause for 1 hour", #selector(pauseHour))
            add(menu, "Pause until tomorrow", #selector(pauseDay))
        } else {
            add(menu, "Resume", #selector(resume))
        }
        menu.addItem(.separator())
        add(menu, "Settings…", #selector(settings))
        menu.addItem(withTitle: "Quit Quiz Pop", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "")
    }

    func add(_ menu: NSMenu, _ title: String, _ action: Selector) {
        menu.addItem(withTitle: title, action: action, keyEquivalent: "").target = self
    }

    /// Never seen, but without it Cmd+C, Cmd+V and Cmd+A do nothing in a text answer.
    func installEditMenu() {
        let edit = NSMenu(title: "Edit")
        edit.addItem(withTitle: "Undo", action: Selector(("undo:")), keyEquivalent: "z")
        edit.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        edit.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        edit.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        edit.addItem(withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        let item = NSMenuItem()
        item.submenu = edit
        NSApp.mainMenu = NSMenu()
        NSApp.mainMenu!.addItem(item)
    }

    @objc func askNow() { show("ask") }
    @objc func settings() { show("settings") }
    @objc func pauseHour() { pausedUntil = Date().addingTimeInterval(3600) }
    @objc func pauseDay() {
        pausedUntil = Calendar.current.date(byAdding: .day, value: 1, to: Calendar.current.startOfDay(for: Date()))
    }
    @objc func resume() { pausedUntil = nil }

    /// Opening the app again from Finder or Spotlight shows its settings.
    func applicationShouldHandleReopen(_ app: NSApplication, hasVisibleWindows: Bool) -> Bool {
        settings()
        return false
    }
}

let delegate = MainActor.assumeIsolated { App() }
NSApplication.shared.delegate = delegate
NSApplication.shared.setActivationPolicy(.accessory)
NSApplication.shared.run()
