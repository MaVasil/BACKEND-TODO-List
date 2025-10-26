const express = require("express");
const fs = require("fs");
const app = express();

let todos = [];

app.get("/todos", (req, res) => {
    try {
        const { userid } = req.headers
        fs.readFile("./todos.json", "utf-8", (err, data) => {
            if (err) {
                throw err;
            }
            todos = data ? JSON.parse(data) : [];
            const userTodos = todos.filter(todo => todo.userId === userid);
            return res.status(200).json({ todos: userTodos });
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.use(express.json());

app.post("/todos", (req, res) => {
    try {
        const { title, desc } = req.body;
        const { userid } = req.headers
        if (!title || !desc) {
            return res
                .status(400)
                .json({ message: "Title and Description are required" });
        }
        const newTodo = {
            title,
            desc,
            isCompleted: false,
            id: todos.length + 1,
            userId: userid
        };

        fs.readFile("./todos.json", "utf-8", (err, data) => {
            if (err) {
                throw err;
            }
            todos = data ? JSON.parse(data) : [];
            todos.push(newTodo);
            fs.writeFile("./todos.json", JSON.stringify(todos), "utf-8", (err) => {
                if (err) {
                    throw err;
                }
            });
        });
        return res
            .status(201)
            .json({ message: "Todo added successfully", todo: newTodo });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.get("/", (req, res) => {
    return res.status(200).json({ message: "Hello World" });
});

app.delete("/todos/:id", (req, res) => {
    try {
        const { id } = req.params;
        const { userid } = req.headers
        const found = todos.find((todo) => todo.id == id && todo.userId === userid);
        const title = found?.title;

        console.log(title);
        if (!title) {
            return res.status(404).json({ message: `Todo with id ${id} not found` });
        }
        todos = todos.filter((todo) => todo.id != id);
        todos = todos.map((todo, index) => ({
            ...todo,
            id: index + 1,
        }));
        fs.writeFile("./todos.json", JSON.stringify(todos), "utf-8", (err) => {
            if (err) {
                throw err;
            }
        });
        return res
            .status(200)
            .json({ message: `Todo ${title} deleted successfully` });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.put("/todos/:id", (req, res) => {
    try {
        const { id } = req.params;
        const { userid } = req.headers
        const { title, desc, isCompleted } = req.body;
        const todoIndex = todos.findIndex((todo) => todo.id == id && todo.userId === userid);
        if (todoIndex === -1) {
            return res.status(404).json({ message: `Todo with id ${id} not found` });
        }
        todos[todoIndex] = { title, desc, isCompleted, id, userId: userid };
        fs.writeFile("./todos.json", JSON.stringify(todos), "utf-8", (err) => {
            if (err) {
                throw err;
            }
        });
        return res
            .status(200)
            .json({
                message: `Todo with id ${id} updated successfully`,
                todo: todos[todoIndex],
            });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
