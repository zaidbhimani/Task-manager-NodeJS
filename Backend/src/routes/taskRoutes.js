import express from "express";
import { getTask, addTask, updateTask, deleteTask,fetchSingleTask } from "../controller/taskController.js";
import { protect } from "../middleware/authMiddleware.js";
const taskRouter = express.Router();

taskRouter.use(protect)

taskRouter.get("/tasks", getTask);
taskRouter.post("/addTask", addTask);
taskRouter.put("/updateTask/:id", updateTask);
taskRouter.delete("/deleteTask/:id",deleteTask);
taskRouter.get("/fetchSingleTask/:id",fetchSingleTask);


export default taskRouter;