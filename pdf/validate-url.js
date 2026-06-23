const dns = require("dns").promises;
const net = require("net");

// Crea un error de validación (HTTP 400) con un mensaje claro para el cliente.
function badRequest(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

// Determina si una IP pertenece a un rango privado, loopback, link-local o
// reservado. Estas direcciones no deben ser accesibles desde el generador de
// PDF para evitar ataques SSRF (p. ej. metadata de la nube o servicios internos).
function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 0) return true; // "this" network
    if (a === 10) return true; // privada
    if (a === 127) return true; // loopback
    if (a === 169 && b === 254) return true; // link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // privada
    if (a === 192 && b === 168) return true; // privada
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast / reservado
    return false;
  }

  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::1" || lower === "::") return true; // loopback / no especificada
    if (lower.startsWith("fe80")) return true; // link-local
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // unique local
    const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIp(mapped[1]); // IPv4 mapeada
    return false;
  }

  return true; // formato desconocido → tratar como no seguro
}

// Valida la URL recibida y devuelve su forma normalizada.
// Lanza un error con statusCode 400 si la URL es inválida o apunta a un
// destino interno/privado.
async function assertSafeUrl(rawUrl) {
  if (typeof rawUrl !== "string" || rawUrl.trim() === "") {
    throw badRequest("La URL es obligatoria.");
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw badRequest("La URL no es válida.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw badRequest("Solo se permiten URLs http o https.");
  }

  const hostname = parsed.hostname;
  let addresses;
  if (net.isIP(hostname)) {
    addresses = [hostname];
  } else {
    try {
      const resolved = await dns.lookup(hostname, { all: true });
      addresses = resolved.map((entry) => entry.address);
    } catch {
      throw badRequest("No se pudo resolver el host de la URL.");
    }
  }

  if (addresses.length === 0 || addresses.some(isPrivateIp)) {
    throw badRequest("La URL apunta a una dirección no permitida.");
  }

  return parsed.toString();
}

module.exports = { assertSafeUrl, isPrivateIp };
