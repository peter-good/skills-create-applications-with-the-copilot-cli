const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { describe, it } = require("node:test");
const { calculate, modulo, power, squareRoot } = require("../calculator.js");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

describe("exported arithmetic functions", () => {
  it("modulo returns a remainder and rejects a zero divisor", () => {
    assert.equal(modulo(10, 4), 2);
    assert.equal(modulo(-10, 4), -2);
    assert.throws(() => modulo(10, 0), /Cannot take modulo by zero/);
    assert.throws(() => modulo(10, -0), /Cannot take modulo by zero/);
  });

  it("power raises the base to the exponent and rejects non-finite results", () => {
    assert.equal(power(2, 3), 8);
    assert.equal(power(9, 0.5), 3);
    assert.throws(() => power(10, 1000), /finite real number/);
    assert.throws(() => power(-1, 0.5), /finite real number/);
  });

  it("squareRoot returns a root and rejects negative or invalid inputs", () => {
    assert.equal(squareRoot(81), 9);
    assert.equal(squareRoot(0), 0);
    assert.throws(() => squareRoot(-1), /square root of a negative number/);
    assert.throws(() => squareRoot("not a number"), /finite number/);
  });
});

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

  it("supports modulo and exponentiation", () => {
    assert.equal(calculate("10", "%", "4"), 2);
    assert.equal(calculate("-10", "%", "4"), -2);
    assert.equal(calculate("2", "^", "3"), 8);
    assert.equal(calculate("9", "^", "0.5"), 3);
  });

  it("supports square roots", () => {
    assert.equal(calculate("81", "sqrt"), 9);
    assert.equal(calculate("0", "sqrt"), 0);
    assert.equal(calculate("2", "sqrt"), Math.sqrt(2));
  });

  it("matches the extended-operation examples", () => {
    assert.equal(calculate("5", "%", "2"), 1);
    assert.equal(calculate("2", "^", "3"), 8);
    assert.equal(calculate("16", "sqrt"), 4);
  });

  it("returns zero when the numerator is zero", () => {
    assert.equal(calculate("0", "/", "5"), 0);
  });

  it("rejects division and modulo by zero, including negative zero", () => {
    assert.throws(() => calculate("20", "/", "0"), /Cannot divide by zero/);
    assert.throws(() => calculate("20", "/", "-0"), /Cannot divide by zero/);
    assert.throws(() => calculate("20", "%", "0"), /Cannot take modulo by zero/);
    assert.throws(() => calculate("20", "%", "-0"), /Cannot take modulo by zero/);
  });

  it("rejects negative square roots and extra square-root operands", () => {
    assert.throws(() => calculate("-1", "sqrt"), /square root of a negative number/);
    assert.throws(() => calculate("9", "sqrt", "2"), /exactly one number/);
  });

  it("rejects exponentiation that is not a finite real number", () => {
    assert.throws(() => calculate("-1", "^", "0.5"), /finite real number/);
    assert.throws(() => calculate("10", "^", "1000"), /finite real number/);
  });

  it("rejects unsupported operators", () => {
    assert.throws(() => calculate("2", "&", "3"), /Unsupported operation/);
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

  it("runs modulo, exponentiation, and square root commands", () => {
    const modulo = spawnSync(process.execPath, [calculatorPath, "5", "%", "2"], {
      encoding: "utf8",
    });
    const exponentiation = spawnSync(process.execPath, [calculatorPath, "2", "^", "3"], {
      encoding: "utf8",
    });
    const squareRoot = spawnSync(process.execPath, [calculatorPath, "sqrt", "16"], {
      encoding: "utf8",
    });

    assert.equal(modulo.status, 0);
    assert.equal(modulo.stdout.trim(), "1");
    assert.equal(exponentiation.status, 0);
    assert.equal(exponentiation.stdout.trim(), "8");
    assert.equal(squareRoot.status, 0);
    assert.equal(squareRoot.stdout.trim(), "4");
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
    assert.match(help.stdout, /sqrt <number>/);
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

  it("reports invalid modulo and square-root inputs", () => {
    const moduloByZero = spawnSync(process.execPath, [calculatorPath, "10", "%", "0"], {
      encoding: "utf8",
    });
    const negativeSquareRoot = spawnSync(process.execPath, [calculatorPath, "sqrt", "-1"], {
      encoding: "utf8",
    });

    assert.equal(moduloByZero.status, 1);
    assert.match(moduloByZero.stderr, /Cannot take modulo by zero/);
    assert.equal(negativeSquareRoot.status, 1);
    assert.match(negativeSquareRoot.stderr, /square root of a negative number/);
  });
});
