import handler from "./api/passages.js";

const req = { query: { station: "STIF:StopArea:SP:474151:" } };
const res = {
  status(code) { this.code = code; return this; },
  json(body) {
    console.log("Statut :", this.code);
    console.log(body.passages?.slice(0, 3) ?? body);
  },
};

await handler(req, res);