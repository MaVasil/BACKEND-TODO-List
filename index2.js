async function addTodo() {
    console.log("Adding a new todo...");
    const response = await fetch("http://localhost:3000/todos", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            title: "New Todo",
            desc: "Description for new todo",
        }),
    });
    const data = await response.json();
    console.log(data);
}

addTodo();
