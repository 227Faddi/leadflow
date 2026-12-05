import type { Request, Response } from "express";
import sequelize from "../config/database.ts";
import { env } from "../config/index.ts";
import Lead from "../models/Lead.ts";
import User from "../models/User.ts";
import {
  generateInsights,
  generateLeadMessage,
} from "../services/aiService.ts";
import { BadRequestError, NotFoundError } from "../utils/errors.ts";
import { getUserId } from "../utils/user.ts";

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
    const lead = await Lead.findOne({
      where: { id: id, userId: getUserId(req) },
    });

    if (!lead) {
      throw new NotFoundError("Lead not found");
    }
    await lead.update({ status: req.body.status });
    res.status(200).send({ message: "Status updated successfully" });
  },

  getLead: async (req: Request, res: Response) => {
    const id = req.params.id;
    const lead = await Lead.findOne({
      where: { id: id, userId: getUserId(req) },
    });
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
    const lead = await Lead.findOne({
      where: { id: id, userId: getUserId(req) },
    });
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

    const message = await generateLeadMessage(lead);
    res.status(200).send({ message });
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

    const message = await generateInsights({ industries, statuses });
    res.status(200).send({ message });
  },
};
