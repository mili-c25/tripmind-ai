import {
  getCurrencyForCountry,
  formatCurrency,
} from "./src/app/lib/currency-utils";

function assertEqual(
  actual: unknown,
  expected: unknown,
  message: string
) {
  if (actual !== expected) {
    throw new Error(
      `${message}\nExpected: ${expected}\nReceived: ${actual}`
    );
  }
}

// Test 1: India
assertEqual(
  getCurrencyForCountry("IN"),
  "INR",
  "India should use INR."
);
console.log("Test 1 passed: India currency lookup.");

// Test 2: France
assertEqual(
  getCurrencyForCountry("FR"),
  "EUR",
  "France should use EUR."
);
console.log("Test 2 passed: France currency lookup.");

// Test 3: Japan
assertEqual(
  getCurrencyForCountry("JP"),
  "JPY",
  "Japan should use JPY."
);
console.log("Test 3 passed: Japan currency lookup.");

// Test 4: Case and whitespace handling
assertEqual(
  getCurrencyForCountry(" fr "),
  "EUR",
  "Country codes should be normalized."
);
console.log("Test 4 passed: Country code normalization.");

// Test 5: Unsupported country
assertEqual(
  getCurrencyForCountry("XX"),
  null,
  "Unsupported country should return null."
);
console.log("Test 5 passed: Unsupported country handling.");

// Test 6: Missing country code
assertEqual(
  getCurrencyForCountry(null),
  null,
  "Missing country code should return null."
);
console.log("Test 6 passed: Missing country handling.");

// Test 7: Invalid country code
assertEqual(
  getCurrencyForCountry("IND"),
  null,
  "Invalid country code should return null."
);
console.log("Test 7 passed: Invalid country code handling.");

// Test 8: INR formatting
const inr = formatCurrency(50000, "INR", "en-IN");

if (!inr.includes("50,000")) {
  throw new Error(`Unexpected INR formatting: ${inr}`);
}
console.log("Test 8 passed: INR currency formatting.");

// Test 9: EUR formatting
const eur = formatCurrency(1200, "EUR", "en-US");

if (!eur.includes("1,200")) {
  throw new Error(`Unexpected EUR formatting: ${eur}`);
}
console.log("Test 9 passed: EUR currency formatting.");

// Test 10: Invalid amount
let invalidAmountRejected = false;

try {
  formatCurrency(Number.NaN, "INR");
} catch {
  invalidAmountRejected = true;
}

assertEqual(
  invalidAmountRejected,
  true,
  "Invalid amounts should be rejected."
);
console.log("Test 10 passed: Invalid amount rejection.");

console.log("\nAll currency utility tests passed!");