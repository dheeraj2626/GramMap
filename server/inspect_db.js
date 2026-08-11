const db = require("./config/db.js");

async function inspect() {
    try {
        const [tables] = await db.query("SHOW TABLES");
        console.log("Tables in database:", tables);
        for (const row of tables) {
            const tableName = Object.values(row)[0];
            const [desc] = await db.query(`DESCRIBE ${tableName}`);
            console.log(`\nTable: ${tableName}`);
            console.table(desc);
        }
    } catch (err) {
        console.error("Error inspecting database:", err);
    } finally {
        process.exit();
    }
}

inspect();
