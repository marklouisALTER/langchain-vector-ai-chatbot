import dotenv from "dotenv";
dotenv.config();
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import client from "../../lib/client.js";
import { OpenAIEmbeddings } from "@langchain/openai";

export const vectorService = {
    async saveDataToDb(){
       try{ 
            const __filename = fileURLToPath(import.meta.url);
            const __dirname = path.dirname(__filename);

            
            // get the data in the txt for processing
            const filePath = path.join(__dirname, "markme-info.txt");
            const text = await readFile(filePath, "utf-8"); 
            
            // split the text 
            const splitter = new RecursiveCharacterTextSplitter({
                chunkSize: 850,  // this is for size of the paragraph
                chunkOverlap: 50,  // overlap this is default daw na chunk overlap for no rendundant data
                separators: ["\n\n", "\n", " ", "",],  // separator 
            });

            const output = await splitter.createDocuments([text]);

            const openAIApiKey = process.env.OPENAI_API_KEY || "";

            await SupabaseVectorStore.fromDocuments(
                output,
                new OpenAIEmbeddings({ openAIApiKey }),
                {
                    client,
                    tableName: 'documents', 
                }
            )

            return {
                success: true,
                chuncks: output.length,
                data: output
            }
        }catch(error){
            throw new Error("Failed to save data to vector DB");
        }
    }
}