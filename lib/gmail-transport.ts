import tls from "node:tls";
import nodemailer from "nodemailer";

const HOST = "smtp.gmail.com";
const PORT = 465;
const CONNECT_TIMEOUT_MS = 15_000;

/**
 * Gmail over TLS, connecting by hostname. Left to itself, nodemailer 10+ passes
 * a list of IPs (IPv6 first) and relies on Node trying each in turn. Cloudflare's
 * runtime only tries the first, so sending fails wherever IPv6 is unreachable.
 */
export function createGmailTransport(auth?: { user?: string; pass?: string }) {
  return nodemailer.createTransport({
    host: HOST,
    port: PORT,
    secure: true,
    auth,
    getSocket(_options, callback) {
      const connection = tls.connect({ host: HOST, port: PORT, servername: HOST });
      const timer = setTimeout(
        () => connection.destroy(new Error("Gmail connection timed out")),
        CONNECT_TIMEOUT_MS,
      );
      const onError = (err: Error) => {
        clearTimeout(timer);
        callback(err, false);
      };
      connection.once("error", onError);
      connection.once("secureConnect", () => {
        clearTimeout(timer);
        connection.off("error", onError);
        callback(null, { connection, secured: true });
      });
    },
  });
}
