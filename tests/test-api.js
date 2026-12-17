import handler from "../api/passages.js";

for (const direction of ["A", "B"]) {
    const req = { query: { station: process.argv[2] ?? "vavin", direction } };
  const res = {
    status(code) { this.code = code; return this; },
    setHeader() {},
    json(body) {
      console.log("Direction", direction, "-> statut", this.code);
      console.log(body);
    },
  };
  await handler(req, res);
}