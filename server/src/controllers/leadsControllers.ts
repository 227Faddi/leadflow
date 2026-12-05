import { ApiError, GoogleGenAI } from "@google/genai";
import type { Request, Response } from "express";
import sequelize from "../config/database.js";
import { env } from "../config/index.js";
import Lead from "../models/Lead.js";
import User from "../models/User.js";
import { getUserId } from "../utils/user.js";
import { AppError, BadRequestError, NotFoundError } from "../utils/errors.js";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
const CURRENT_MODEL = env.CURRENT_MODEL;

export default {
  getLeads: async (req: Request, res: Response) => {
    const leads = await Lead.findAll({
      where: { userId: getUserId(req) },
      order: [[sequelize.literal("status"), "ASC"]],
    });
    res.status(200).send(leads);
  },

  addLead: async (req: Request, res: Response) => {
    const { name, email, industry, phone, location } = req.body;
    await Lead.create({
      name,
      email,
      industry,
      phone,
      location,
      userId: getUserId(req),
    });
    res.status(200).send({ message: "Lead added successfully" });
  },

  deleteLead: async (req: Request, res: Response) => {
    const id = req.params.id;
    await Lead.destroy({
      where: {
        id: id,
        userId: getUserId(req),
      },
    });
    res.status(200).send({ message: "Lead deleted successfully" });
  },

  deleteAllLeads: async (req: Request, res: Response) => {
    const user = await User.findOne({
      where: { id: getUserId(req) },
    });

    if (user?.id === env.GUEST_ID) {
      throw new BadRequestError(
        "Sorry you can not delete this profile, create a new one instead"
      );
    }
    await Lead.destroy({
      where: {
        userId: getUserId(req),
      },
    });
    res.status(200).send({ message: "Leads deleted successfully" });
  },

  updateLeadStatus: async (req: Request, res: Response) => {
    const id = req.params.id;
    const lead = await Lead.findOne({ where: { id: id, userId: getUserId(req) } });

    if (!lead) {
      throw new NotFoundError("Lead not found");
    }
    await lead.update({ status: req.body.status });
    res.status(200).send({ message: "Status updated successfully" });
  },

  getLead: async (req: Request, res: Response) => {
    const id = req.params.id;
    const lead = await Lead.findOne({ where: { id: id, userId: getUserId(req) } });
    if (!lead) {
      throw new NotFoundError("Lead not found");
    }
    res.status(200).send(lead);
  },

  getIndustryCount: async (req: Request, res: Response) => {
    const data = await Lead.findAll({
      where: { userId: getUserId(req) },
      attributes: [
        "industry",
        [sequelize.fn("COUNT", sequelize.col("industry")), "value"],
      ],
      limit: 5,
      order: [[sequelize.literal("value"), "DESC"]],
      group: ["industry"],
      raw: true,
    });

    res.status(200).send(data);
  },

  getStatusCount: async (req: Request, res: Response) => {
    const data = await Lead.findAll({
      where: { userId: getUserId(req) },
      attributes: [
        "status",
        [sequelize.fn("COUNT", sequelize.col("status")), "value"],
      ],
      group: ["status"],
      raw: true,
    });

    res.status(200).send(data);
  },

  updateLead: async (req: Request, res: Response) => {
    const id = req.params.id;
    const lead = await Lead.findOne({ where: { id: id, userId: getUserId(req) } });
    if (!lead) {
      throw new NotFoundError("Lead not found");
    }
    // Only these fields can be changed; fields that weren't sent keep their value
    await lead.update(req.body, {
      fields: ["name", "email", "industry", "phone", "location"],
    });
    res.status(200).send({ message: "Lead updated successfully" });
  },

  getLeadMessage: async (req: Request, res: Response) => {
    const id = req.params.id;
    const lead = await Lead.findOne({
      where: { id: id, userId: getUserId(req) },
      attributes: {
        exclude: ["id", "status", "userId", "createdAt", "updatedAt"],
      },
      raw: true,
    });
    if (!lead) {
      throw new NotFoundError("Lead not found");
    }

    const prompt = `
      Write a short, friendly sales email for ${lead.name} in the ${lead.industry} industry located in ${lead.location}. Follow this structure:  
      1. **Structure Flow**:  
      - Subject line: Mention ${lead.industry} and ${lead.location} (e.g., "Boost Your [Industry] Success in [City]").  
      - Opening: Greet ${lead.name}, introduce [Your Company], and mention how you help ${lead.industry} businesses (include [service details]).  
      - Hook: Reference ${lead.location}’s ${lead.industry} scene and hint at a result like [insert result].  
      - CTA: Ask to schedule a call.  
      - Sign-off: Close with "[Your Full Name]".  
      2. **Rules**:  
      - Keep [bracketed placeholders] for user inputs.  
      - Stay under 100 words.
    `;

    try {
      const response = await ai.models.generateContent({
        model: CURRENT_MODEL,
        contents: prompt,
      });
      res.status(200).send({ message: response.text });
    } catch (error) {
      if (error instanceof ApiError) {
        console.error("Gemini API Error:", error.status, error.message);
        if (error.status === 429) {
          throw new AppError(
            "AI service rate limit exceeded. Please try again later.",
            429
          );
        }
        if (error.status === 503) {
          throw new AppError(
            "AI service is currently overloaded. Please try again later.",
            503
          );
        }
      }
      console.error("Unexpected error generating message:", error);
      throw new AppError("Failed to generate message.");
    }
  },

  getInsights: async (req: Request, res: Response) => {
    const statuses = await Lead.findAll({
      where: { userId: getUserId(req) },
      attributes: [
        "status",
        [sequelize.fn("COUNT", sequelize.col("status")), "value"],
      ],
      group: ["status"],
      raw: true,
    });

    const industries = await Lead.findAll({
      where: { userId: getUserId(req) },
      attributes: [
        "industry",
        [sequelize.fn("COUNT", sequelize.col("industry")), "value"],
      ],
      limit: 5,
      order: [[sequelize.literal("value"), "DESC"]],
      group: ["industry"],
      raw: true,
    });

    const prompt = `
      Analyze the following lead analytics data and provide a summary of key trends and insights. 
      Focus on identifying lead distribution patterns across industries and statuses, as well as suggesting opportunities for improvement. 
      Please provide a concise 3-4 sentence summary highlighting important findings.
      **Strictly stay under 100 words.**
      **Data**: 
      - Industries: ${JSON.stringify(industries)} 
      - Statuses: ${JSON.stringify(statuses)}
    `;

    try {
      const response = await ai.models.generateContent({
        model: CURRENT_MODEL,
        contents: prompt,
      });
      res.status(200).send({ message: response.text });
    } catch (error) {
      if (error instanceof ApiError) {
        console.error("Gemini API Error:", error.status, error.message);
        if (error.status === 429) {
          throw new AppError(
            "AI service rate limit exceeded. Please try again later.",
            429
          );
        }
        if (error.status === 503) {
          throw new AppError(
            "AI service is currently overloaded. Please try again later.",
            503
          );
        }
      }
      console.error("Unexpected error generating insights:", error);
      throw new AppError("Failed to generate insights.");
    }
  },
};
