
export const itinerarySchema = {
  type: "object",
  properties: {
    destination: {
      type: "string",
      description: "The destination of the trip.",
    },
    tripSummary: {
      type: "string",
      description: "A short overview of the complete itinerary.",
    },
    currency: {
      type: "string",
      description: "Currency used for all estimated costs, such as INR.",
    },
    totalEstimatedCost: {
      type: "number",
      description: "Estimated total trip cost in the selected currency.",
    },
    days: {
      type: "array",
      description: "The complete day-wise itinerary.",
      items: {
        type: "object",
        properties: {
          dayNumber: {
            type: "integer",
            description: "The sequential day number, starting from 1.",
          },
          date: {
            type: "string",
            description: "The date of this itinerary day in YYYY-MM-DD format.",
          },
          title: {
            type: "string",
            description: "A unique title describing the day's theme.",
          },
          description: {
            type: "string",
            description: "A short overview of the day's plan.",
          },
          activities: {
            type: "array",
            description: "Activities planned for this day.",
            items: {
              type: "object",
              properties: {
                name: {
                  type: "string",
                  description: "Name of the activity or attraction.",
                },
                category: {
                  type: "string",
                  enum: [
                    "sightseeing",
                    "adventure",
                    "food",
                    "culture",
                    "relaxation",
                    "shopping",
                    "transport",
                    "other",
                  ],
                },
                location: {
                  type: "string",
                  description: "Location or area where the activity takes place.",
                },
                description: {
                  type: "string",
                  description: "What the traveller can do during this activity.",
                },
                startTime: {
                  type: "string",
                  description: "Suggested start time in HH:MM format.",
                },
                duration: {
                  type: "string",
                  description: "Estimated duration of the activity.",
                },
                estimatedCost: {
                  type: "number",
                  description: "Estimated activity cost per traveller.",
                },
              },
              required: [
                "name",
                "category",
                "location",
                "description",
                "startTime",
                "duration",
                "estimatedCost",
              ],
              additionalProperties: false,
            },
          },
        },
        required: [
          "dayNumber",
          "date",
          "title",
          "description",
          "activities",
        ],
        additionalProperties: false,
      },
    },
  },
  required: [
    "destination",
    "tripSummary",
    "currency",
    "totalEstimatedCost",
    "days",
  ],
  additionalProperties: false,
} as const;
