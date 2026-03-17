import mongoose from "mongoose";
import * as dotenv from "dotenv";
import path from "path";
import { DashboardModel, TicketModel, SuggestionModel } from "./src/lib/models";
// Use the compiled models file or import schemas directly if running via tsx.
import seedData from "./src/data/seed.json";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Please define MONGODB_URI in .env.local");
  process.exit(1);
}

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI as string);
    console.log("Connected successfully.");

    console.log("Clearing existing data...");
    await DashboardModel.deleteMany({});
    await TicketModel.deleteMany({});
    await SuggestionModel.deleteMany({});

    console.log("Seeding Dashboards...");
    await DashboardModel.insertMany(seedData.dashboards);

    console.log("Seeding Tickets...");
    // Map date_created to created_at
    interface SeedTicket {
      id: string;
      title: string;
      description: string;
      requested_by: string;
      assigned_to: string;
      priority: string;
      status: string;
      related_dashboard: string;
      order_index: number;
      date_created: string;
      updated_at: string;
    }
    const modifiedTickets = (seedData.tickets as SeedTicket[]).map((t) => ({
      ...t,
      created_at: t.date_created || new Date().toISOString().split("T")[0],
      updated_at: t.updated_at || new Date().toISOString().split("T")[0],
    }));
    await TicketModel.insertMany(modifiedTickets);

    console.log("Seeding Suggestions...");
    await SuggestionModel.insertMany(seedData.suggestions);

    console.log("Seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

seed();
