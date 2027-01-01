export type { Client } from "~/features/crm/types/client";
export { createClientByContractorId, deleteClient, updateClient } from "./mutations";
export type { ClientListItem, ClientListOptions, ClientListResult } from "./queries";
export {
  getClientById,
  getClientCountByContractorId,
  getClientListByContractorId,
  getClientsByContractorId
} from "./queries";
export { clients } from "./schema";
