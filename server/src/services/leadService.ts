import type {
  CreateLeadInput,
  Status,
  UpdateLeadInput,
} from "@leadflow/shared";
import sequelize from "../config/database.ts";
import { env } from "../config/index.ts";
import Lead from "../models/Lead.ts";
import { BadRequestError, NotFoundError } from "../utils/errors.ts";
import { generateInsights, generateLeadMessage } from "./aiService.ts";

// Every query is scoped to the user, so nobody can read or change another user's leads

export const listLeads = (userId: string) =>
  Lead.findAll({
    where: { userId },
    order: [[sequelize.literal("status"), "ASC"]],
  });

export const getLead = async (userId: string, id: string) => {
  const lead = await Lead.findOne({ where: { id, userId } });
  if (!lead) {
    throw new NotFoundError("Lead not found");
  }
  return lead;
};

export const createLead = (userId: string, data: CreateLeadInput) => {
  const { name, email, industry, phone, location } = data;
  return Lead.create({ name, email, industry, phone, location, userId });
};

export const updateLead = async (
  userId: string,
  id: string,
  data: UpdateLeadInput
) => {
  const lead = await getLead(userId, id);
  // Only these fields can be changed; fields that weren't sent keep their value
  await lead.update(data, {
    fields: ["name", "email", "industry", "phone", "location"],
  });
};

export const updateLeadStatus = async (
  userId: string,
  id: string,
  status: Status
) => {
  const lead = await getLead(userId, id);
  await lead.update({ status });
};

export const deleteLead = (userId: string, id: string) =>
  Lead.destroy({ where: { id, userId } });

export const deleteAllLeads = async (userId: string) => {
  if (userId === env.GUEST_ID) {
    throw new BadRequestError(
      "Sorry you can not delete this profile, create a new one instead"
    );
  }
  await Lead.destroy({ where: { userId } });
};

export const getStatusCounts = (userId: string) =>
  Lead.findAll({
    where: { userId },
    attributes: [
      "status",
      [sequelize.fn("COUNT", sequelize.col("status")), "value"],
    ],
    group: ["status"],
    raw: true,
  });

// The 5 industries with the most leads
export const getTopIndustryCounts = (userId: string) =>
  Lead.findAll({
    where: { userId },
    attributes: [
      "industry",
      [sequelize.fn("COUNT", sequelize.col("industry")), "value"],
    ],
    limit: 5,
    order: [[sequelize.literal("value"), "DESC"]],
    group: ["industry"],
    raw: true,
  });

export const getLeadMessage = async (userId: string, id: string) => {
  const lead = await getLead(userId, id);
  return generateLeadMessage(lead);
};

export const getInsights = async (userId: string) => {
  const [statuses, industries] = await Promise.all([
    getStatusCounts(userId),
    getTopIndustryCounts(userId),
  ]);
  return generateInsights({ industries, statuses });
};
