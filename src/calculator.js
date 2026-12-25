#!/usr/bin/env node

// Supported operations: addition (+), subtraction (-), multiplication (*), division (/),
// modulo (%), exponentiation (^), and square root (sqrt).
function parseNumber(value, name) {
  if (value === undefined || (typeof value === "string" && value.trim() === "")) {
    throw new Error(`Please provide a ${name} number.`);
  }

  if (typeof value !== "number" && typeof value !== "string") {
    throw new Error(`The ${name} value must be a finite number.`);
  }

  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`The ${name} value must be a finite number.`);
  }

  return number;
}

function finiteResult(result) {
  if (!Number.isFinite(result)) {
    throw new Error("The operation must produce a finite real number.");
  }

  return result;
}

function modulo(a, b) {
  const dividend = parseNumber(a, "first");
  const divisor = parseNumber(b, "second");
  if (divisor === 0) {
    throw new Error("Cannot take modulo by zero.");
  }

  return dividend % divisor;
}

function power(base, exponent) {
  const finiteBase = parseNumber(base, "base");
  const finiteExponent = parseNumber(exponent, "exponent");
  return finiteResult(finiteBase ** finiteExponent);
}

function squareRoot(n) {
  const radicand = parseNumber(n, "radicand");
  if (radicand < 0) {
    throw new Error("Cannot calculate the square root of a negative number.");
  }

  return Math.sqrt(radicand);
}

const operations = {
  "+": (left, right) => left + right,
  "-": (left, right) => left - right,
  "*": (left, right) => left * right,
  "/": (left, right) => {
    if (right === 0) {
      throw new Error("Cannot divide by zero.");
    }

    return left / right;
  },
  "%": modulo,
  "^": power,
};

function calculate(leftInput, operator, rightInput) {
  if (operator === "sqrt") {
    if (rightInput !== undefined) {
      throw new Error("Square root takes exactly one number.");
    }

    return squareRoot(leftInput);
  }

  const operation = operations[operator];
  if (!operation) {
    throw new Error(`Unsupported operation "${operator}". Use +, -, *, /, %, ^, or sqrt.`);
  }

  const left = parseNumber(leftInput, "first");
  const right = parseNumber(rightInput, "second");
  return finiteResult(operation(left, right));
}

function main(args) {
  const usage = [
    "Usage: node src/calculator.js <number> <+|-|*|/|%|^> <number>",
    "       node src/calculator.js sqrt <number>",
  ].join("\n");

  if (args.length === 1 && (args[0] === "--help" || args[0] === "-h")) {
    console.log(usage);
    return;
  }

  if (args.length === 2 && args[0] === "sqrt") {
    console.log(calculate(args[1], "sqrt"));
    return;
  }

  if (args.length !== 3) {
    throw new Error(usage);
  }

  console.log(calculate(args[0], args[1], args[2]));
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
