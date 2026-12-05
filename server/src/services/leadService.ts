import {
  type CreateLeadInput,
  GUEST_USER_ID,
  type Status,
  type UpdateLeadInput,
} from "@leadflow/shared";
import sequelize from "../config/database.ts";
import Lead from "../models/Lead.ts";
import { ForbiddenError, NotFoundError } from "../utils/errors.ts";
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

// Every visitor shares the guest's demo leads, so the guest can only change their status
const assertNotGuest = (userId: string) => {
  if (userId === GUEST_USER_ID) {
    throw new ForbiddenError(
      "The guest demo can only change lead statuses. Create an account to add, edit or delete leads."
    );
  }
};

export const createLead = async (userId: string, data: CreateLeadInput) => {
  assertNotGuest(userId);
  const { name, email, industry, phone, location } = data;
  return Lead.create({ name, email, industry, phone, location, userId });
};

export const updateLead = async (
  userId: string,
  id: string,
  data: UpdateLeadInput
) => {
  assertNotGuest(userId);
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

export const deleteLead = async (userId: string, id: string) => {
  assertNotGuest(userId);
  await Lead.destroy({ where: { id, userId } });
};

export const deleteAllLeads = async (userId: string) => {
  assertNotGuest(userId);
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
