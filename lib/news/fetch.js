import { lookup } from "node:dns";
import { get } from "node:https";
import { BlockList, isIPv4 } from "node:net";

const reserved = new BlockList();
for (const range of [
  "0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16",
  "172.16.0.0/12", "192.0.0.0/24", "192.0.2.0/24", "192.88.99.0/24", "192.168.0.0/16",
  "198.18.0.0/15", "198.51.100.0/24", "203.0.113.0/24", "224.0.0.0/3",
]) {
  const [address, bits] = range.split("/");
  reserved.addSubnet(address, Number(bits));
}

export function publicIPv4(address) {
  return isIPv4(address) && !reserved.check(address);
}

// Validate the address used by the socket itself. Never fetch article URLs.
function resolveFeed(host, options, callback) {
  lookup(host, { family: 4 }, (error, address) => {
    if (error || !publicIPv4(address)) return callback(new Error("Feed address unavailable"));
    callback(null, address, 4);
  });
}

export function fetchFeed(url) {
  const allowed = ["https://hn.algolia.com", "https://www.cisa.gov"];
  if (!allowed.includes(url.origin) || url.username || url.password) throw new Error("Invalid feed");
  return new Promise((resolve, reject) => {
    const request = get(url, {
      lookup: resolveFeed, family: 4, agent: false, signal: AbortSignal.timeout(10000),
      headers: { Accept: "application/json", "Accept-Encoding": "identity" },
    }, response => {
      response.on("error", reject);
      if (response.statusCode !== 200) {
        response.destroy();
        reject(new Error("Unexpected feed status"));
        return;
      }
      let bytes = 0;
      const chunks = [];
      response.on("data", chunk => {
        bytes += chunk.length;
        if (bytes > 5_000_000) response.destroy(new Error("Feed too large"));
        else chunks.push(chunk);
      });
      response.on("end", () => {
        try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
        catch (error) { reject(error); }
      });
    });
    request.on("error", reject);
  });
}
