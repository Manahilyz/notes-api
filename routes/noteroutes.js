import express from "express";
import Note from "../models/Note.js";

const router = express.Router();

// GET all notes
router.get("/", async (req, res) => {
    try {
        const notes = await Note.find();
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST create note
router.post("/", async (req, res) => {
    try {
        const newNote = await Note.create({
            title: req.body.title,
            description: req.body.description
        });

        res.status(201).json({
            message: "Note created successfully!",
            note: newNote
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET single note
router.get("/:id", async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                message: "Note not found!"
            });
        }

        res.json(note);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update note
router.put("/:id", async (req, res) => {
    try {
        const updatedNote = await Note.findByIdAndUpdate(
            req.params.id,
            {
                title: req.body.title,
                description: req.body.description
            },
            { new: true, runValidators: true }
        );

        if (!updatedNote) {
            return res.status(404).json({
                message: "Note not found!"
            });
        }

        res.json({
            message: "Note updated successfully!",
            note: updatedNote
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE note
router.delete("/:id", async (req, res) => {
    try {
        const deletedNote = await Note.findByIdAndDelete(req.params.id);

        if (!deletedNote) {
            return res.status(404).json({
                message: "Note not found!"
            });
        }

        res.json({
            message: "Note deleted successfully!"
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;