import { Router } from "express";
import * as os from "../controllers/osController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = Router();
router.use(authenticate, authorize("admin", "staff"));

router.get("/overview", os.overview);
router.get("/reports", os.reports);

// Messagerie
router.get("/channels", os.channelsList);
router.post("/channels", os.channelCreate);
router.post("/channels/dm", os.dmOpen);
router.get("/channels/:id/messages", os.messagesList);
router.post("/channels/:id/messages", os.messageCreate);
router.patch("/messages/:id", os.messageEdit);
router.delete("/messages/:id", os.messageDelete);

// Tâches
router.get("/tasks", os.tasksList);
router.post("/tasks", os.taskCreateH);
router.post("/tasks/reorder", os.tasksReorder);
router.get("/tasks/:id", os.taskGet);
router.patch("/tasks/:id", os.taskUpdateH);
router.delete("/tasks/:id", os.taskDelete);
router.post("/tasks/:id/comments", os.taskComment);

// Temps
router.get("/time", os.timeList);
router.post("/time", os.timeCreate);
router.delete("/time/:id", os.timeDelete);

// Présences et congés
router.get("/attendance", os.attendanceList);
router.get("/attendance/today", os.attendanceToday);
router.post("/attendance/clock-in", os.clockIn);
router.post("/attendance/clock-out", os.clockOut);
router.get("/leaves", os.leavesList);
router.post("/leaves", os.leaveCreate);
router.patch("/leaves/:id", os.leaveReview);
router.delete("/leaves/:id", os.leaveCancel);

// Finance
router.get("/expenses", os.expenses.list);
router.post("/expenses", os.expenses.create);
router.patch("/expenses/:id", os.expenses.update);
router.post("/expenses/:id/review", os.expenseReview);
router.delete("/expenses/:id", os.expenses.remove);

// CRM
router.get("/notes", os.notesList);
router.post("/notes", os.noteCreate);
router.delete("/notes/:id", os.noteDelete);

// Dev Studio
router.get("/repos", os.repos.list);
router.post("/repos", os.repos.create);
router.patch("/repos/:id", os.repos.update);
router.delete("/repos/:id", os.repos.remove);
router.get("/deployments", os.deployments.list);
router.post("/deployments", os.deployments.create);
router.patch("/deployments/:id", os.deployments.update);
router.delete("/deployments/:id", os.deployments.remove);

// Infrastructure
router.get("/services", os.services.list);
router.post("/services", os.services.create);
router.patch("/services/:id", os.services.update);
router.delete("/services/:id", os.services.remove);
router.post("/services/:id/check", os.serviceCheck);
router.get("/services/:id/checks", os.serviceChecks);
router.get("/incidents", os.incidents.list);
router.post("/incidents", os.incidents.create);
router.patch("/incidents/:id", os.incidentUpdate);
router.delete("/incidents/:id", os.incidents.remove);

// Connaissances et agenda
router.get("/docs", os.docs.list);
router.get("/docs/:id", os.docs.get);
router.post("/docs", os.docs.create);
router.patch("/docs/:id", os.docs.update);
router.delete("/docs/:id", os.docs.remove);
router.get("/events", os.events.list);
router.post("/events", os.events.create);
router.patch("/events/:id", os.events.update);
router.delete("/events/:id", os.events.remove);

// Paramètres et audit
router.get("/settings", os.settingsGet);
router.put("/settings/:key", os.settingsSet);
router.get("/audit", authorize("admin"), os.auditList);

export default router;
