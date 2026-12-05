import type { Request, Response } from "express";
import * as leadService from "../services/leadService.ts";
import { getUserId } from "../utils/user.ts";

// Handlers for routes with an :id parameter
type LeadIdRequest = Request<{ id: string }>;

export default {
  getLeads: async (req: Request, res: Response) => {
    const leads = await leadService.listLeads(getUserId(req));
    res.status(200).send(leads);
  },

  addLead: async (req: Request, res: Response) => {
    await leadService.createLead(getUserId(req), req.body);
    res.status(200).send({ message: "Lead added successfully" });
  },

  deleteLead: async (req: LeadIdRequest, res: Response) => {
    await leadService.deleteLead(getUserId(req), req.params.id);
    res.status(200).send({ message: "Lead deleted successfully" });
  },

  deleteAllLeads: async (req: Request, res: Response) => {
    await leadService.deleteAllLeads(getUserId(req));
    res.status(200).send({ message: "Leads deleted successfully" });
  },

  updateLeadStatus: async (req: LeadIdRequest, res: Response) => {
    await leadService.updateLeadStatus(
      getUserId(req),
      req.params.id,
      req.body.status
    );
    res.status(200).send({ message: "Status updated successfully" });
  },

  getLead: async (req: LeadIdRequest, res: Response) => {
    const lead = await leadService.getLead(getUserId(req), req.params.id);
    res.status(200).send(lead);
  },

  getIndustryCount: async (req: Request, res: Response) => {
    const data = await leadService.getTopIndustryCounts(getUserId(req));
    res.status(200).send(data);
  },

  getStatusCount: async (req: Request, res: Response) => {
    const data = await leadService.getStatusCounts(getUserId(req));
    res.status(200).send(data);
  },

  updateLead: async (req: LeadIdRequest, res: Response) => {
    await leadService.updateLead(getUserId(req), req.params.id, req.body);
    res.status(200).send({ message: "Lead updated successfully" });
  },

  getLeadMessage: async (req: LeadIdRequest, res: Response) => {
    const message = await leadService.getLeadMessage(
      getUserId(req),
      req.params.id
    );
    res.status(200).send({ message });
  },

  getInsights: async (req: Request, res: Response) => {
    const message = await leadService.getInsights(getUserId(req));
    res.status(200).send({ message });
  },
};
