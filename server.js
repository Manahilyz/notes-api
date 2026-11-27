
import express from "express";
import noteRoutes from "./routes/noteroutes.js";
import connectDB from "./routes/config/db.js";

const app = express();

app.use(express.json());


app.use(express.static("routes/frontend"));

app.use("/notes", noteRoutes)




const startServer = async () => {
    await connectDB();

    app.listen(5000, () => {
        console.log("Server running on port 5000");
    });
};

startServer();

