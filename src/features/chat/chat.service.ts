import dotenv from "dotenv";
dotenv.config();
import { PromptTemplate } from "@langchain/core/prompts";
import { ChatOpenAI } from "@langchain/openai"; 
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnablePassthrough, RunnableSequence } from "@langchain/core/runnables";
import { retreiver } from "../../lib/retriever.js";
import { combineDocuments } from "../../lib/combine_docs.js";
import { formatConvHistory } from "../../lib/conv_history.js";

export const chatService = {
    async chatBot(question: string, convHistory: string[]){
        try{ 
            const openAIApiKey = process.env.OPENAI_API_KEY;
            const llm = new ChatOpenAI({ 
                openAIApiKey,
                model: "gpt-3.5-turbo",
                maxTokens: 300,
                timeout: 15000
             });

            // I created a prompt for us to make it turn the question into standalone question
            // its like we are removing the unecessary word for better or accurate response.
            const standaloneQuestionTemplate = `Given some conversation history (if any) and a question, convert the question to a standalone question. 
            conversation history: {conv_history}
            question: {question} 
            standalone question:`;

            // answer template so after the standalone question responded by langchain we are going to instruct 
            // the ai that this is the format we are receiving the question(formatted), context (the matched data that we get in the vectordb)
            const answerTemplate = `You are a helpful and enthusiastic support bot who can answer a given question about Mark Louis Bernardo based on the context 
            provided and the conversation history. Try to find the answer in the context. If the answer is not given in the context, find the answer 
            in the conversation history if possible. If you really don't know the answer, say "I'm sorry, I don't know the answer to that." 
            And direct the questioner to email marklouisbernando318@gmail.com. Don't try to make up an answer. Always speak as if you were chatting to a friend.
            context: {context}
            conversation history: {conv_history}
            question: {question}
            answer: `

            // make we created a prompt from the template.
            const standaloneQuestionPrompt = PromptTemplate.fromTemplate(standaloneQuestionTemplate);
            const answerPrompt = PromptTemplate.fromTemplate(answerTemplate);
           
            // we feed the standalone instruction prompt to the pipe(llm) then the return is formatted question and we use stringoutput to 
            // remove the other data we only need the content (string output parser)
            const standaloneQuestionChain = standaloneQuestionPrompt.pipe(llm).pipe(new StringOutputParser());

            // we created runnable sequence so we are going to pass the result of the result of this.
            const retrieverChain = RunnableSequence.from([
                prevResult => prevResult.standalone_question,
                retreiver,
                combineDocuments
            ])

            // same in the standalone question we fix the format of the answer to make it more formal or easy to understand by the AI.
            const answerChain = answerPrompt.pipe(llm).pipe(new StringOutputParser());

            // we chain it using runnable sequence
            const chain = RunnableSequence.from([
                {   // first we insert the question and then we created second args inside this obj
                    // which is the result of the question original_output and use the runnable passthrough
                    // to pass this answer down the next sequence.
                    standalone_question: standaloneQuestionChain,
                    original_output: new RunnablePassthrough()
                },
                {
                    // so we use the retriever to get the match data in the vector db 
                    // and we add second argument to match the original_output (question) in the first obj see the line 61
                    context: retrieverChain,
                    question: ({ original_output }) => original_output.question,
                    conv_history: ({ original_output }) => original_output.conv_history
                },

                // then the match embeddings and the question we feed it in the instruction that we did in the answer chain
                // to format it again.
                answerChain
            ])

            

            // we invoke the question here so we can use the chain.
            const response = await chain.invoke({
                question,
                conv_history: formatConvHistory(convHistory)
            }) 
            return response;
        }catch(error) {
            throw new Error("Error sending the chat.")
        }
    }
}