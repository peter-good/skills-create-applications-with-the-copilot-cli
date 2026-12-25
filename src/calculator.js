#!/usr/bin/env node

// Supported operations: addition (+), subtraction (-), multiplication (*), and division (/).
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
};

function parseNumber(value, name) {
  if (value === undefined || value.trim() === "") {
    throw new Error(`Please provide a ${name} number.`);
  }

  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`The ${name} value must be a finite number.`);
  }

  return number;
}

function calculate(leftInput, operator, rightInput) {
  const operation = operations[operator];
  if (!operation) {
    throw new Error(`Unsupported operation "${operator}". Use +, -, *, or /.`);
  }

  const left = parseNumber(leftInput, "first");
  const right = parseNumber(rightInput, "second");
  return operation(left, right);
}

function main(args) {
  if (args.length === 1 && (args[0] === "--help" || args[0] === "-h")) {
    console.log("Usage: node src/calculator.js <number> <+|-|*|/> <number>");
    return;
  }

  if (args.length !== 3) {
    throw new Error("Usage: node src/calculator.js <number> <+|-|*|/> <number>");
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

module.exports = { calculate };
