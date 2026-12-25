const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { describe, it } = require("node:test");
const { calculate } = require("../calculator.js");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

describe("calculate", () => {
  it("supports all four operations shown in the example", () => {
    assert.equal(calculate("2", "+", "3"), 5);
    assert.equal(calculate("10", "-", "4"), 6);
    assert.equal(calculate("45", "*", "2"), 90);
    assert.equal(calculate("20", "/", "5"), 4);
  });

  it("supports decimal and negative values", () => {
    assert.equal(calculate("2.5", "+", "0.5"), 3);
    assert.equal(calculate("-10", "-", "-4"), -6);
    assert.equal(calculate("-7", "*", "3"), -21);
    assert.equal(calculate("7", "/", "-2"), -3.5);
  });

  it("returns zero when the numerator is zero", () => {
    assert.equal(calculate("0", "/", "5"), 0);
  });

  it("rejects division by zero, including negative zero", () => {
    assert.throws(() => calculate("20", "/", "0"), /Cannot divide by zero/);
    assert.throws(() => calculate("20", "/", "-0"), /Cannot divide by zero/);
  });

  it("rejects unsupported operators", () => {
    assert.throws(() => calculate("2", "^", "3"), /Unsupported operation/);
    assert.throws(() => calculate("2", "%", "3"), /Unsupported operation/);
  });

  it("rejects missing, blank, non-numeric, and non-finite operands", () => {
    assert.throws(() => calculate(undefined, "+", "2"), /first number/);
    assert.throws(() => calculate("2", "+", ""), /second number/);
    assert.throws(() => calculate("abc", "+", "2"), /first value must be a finite number/);
    assert.throws(() => calculate("2", "+", "Infinity"), /second value must be a finite number/);
  });
});

describe("calculator CLI", () => {
  it("prints the result for a valid calculation", () => {
    const result = spawnSync(process.execPath, [calculatorPath, "45", "*", "2"], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), "90");
    assert.equal(result.stderr, "");
  });

  it("shows usage for help and invalid argument counts", () => {
    const help = spawnSync(process.execPath, [calculatorPath, "--help"], {
      encoding: "utf8",
    });
    const invalidArguments = spawnSync(process.execPath, [calculatorPath, "2", "+"], {
      encoding: "utf8",
    });

    assert.equal(help.status, 0);
    assert.match(help.stdout, /Usage:/);
    assert.equal(invalidArguments.status, 1);
    assert.match(invalidArguments.stderr, /Usage:/);
  });

  it("reports division by zero as a CLI error", () => {
    const result = spawnSync(process.execPath, [calculatorPath, "20", "/", "0"], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Cannot divide by zero/);
  });
});
