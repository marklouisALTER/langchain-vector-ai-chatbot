import dotenv from "dotenv";
dotenv.config();
import { createClient } from "@supabase/supabase-js";
 
const client = createClient(
    process.env.SUPABASE_URL_LC_CHATBOT || "",
    process.env.SUPABASE_API_KEY || ""
)

export default client;
