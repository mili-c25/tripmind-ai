
import { geocodeDestination } from "./src/app/lib/geocoding-provider";

async function runTests() {
  const destinations = [
    "Goa, India",
    "Kolkata, West Bengal, India",
    "Paris, France",
    "Goa, France",
    "NonexistentPlace12345",
    "Springfield","Goa",
  ];

  for (const destination of destinations) {
    console.log(`\n--- Testing: ${destination} ---`);

    try {
      const result = await geocodeDestination(destination);

      console.log("Status:", result.status);

      if (result.status === "resolved") {
        console.log("Resolved candidate:");
        console.log(result.candidate);
      } else if (result.status === "ambiguous") {
        console.log(
          "Number of candidates:",
          result.candidates.length
        );

        result.candidates.forEach((candidate, index) => {
          console.log(`Candidate ${index + 1}:`, candidate);
        });
      } else {
        console.log("No matching destinations found.");
      }
    } catch (error) {
      console.error(
        "Error:",
        error instanceof Error ? error.message : error
      );
    }
  }
}

runTests();
