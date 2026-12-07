const ID = /^[\w.*-]{0,64}$/; // "*" = portal "all genres"

function statusFor(err) {
  if (err.code === "CIRCUIT_OPEN") return 503;
  if (err.code === "AUTH_FAILED") return 502;
  if (["ECONNABORTED", "ETIMEDOUT", "ENOTFOUND", "ECONNREFUSED"].includes(err.code)) return 504;
  return 502;
}

function sendError(res, err) {
  res.status(err.status || statusFor(err)).json({ status: "fail", message: err.message });
}

function invalid(what) {
  return Object.assign(new Error(`Invalid ${what}`), { status: 400 });
}

// Each validator returns the cleaned value or throws a 400.
const v = {
  id: (value, what = "id") => {
    const s = value === undefined ? "" : String(value);
    if (!ID.test(s)) throw invalid(what);
    return s;
  },
  page: (value) => {
    const n = value === undefined ? 1 : Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 10000) throw invalid("page");
    return n;
  },
  text: (value, what, max = 100) => {
    const s = value === undefined ? "" : String(value);
    if (s.length > max) throw invalid(what);
    return s;
  },
};

module.exports = { statusFor, sendError, v };
