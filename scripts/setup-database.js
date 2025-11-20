import pkg from "pg";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

console.log("Database setup script loaded");

const { Pool } = pkg;
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Database setup script
 * This script creates the database tables and seeds initial data
 */

const setupDatabase = async () => {
	// Use DATABASE_URL if available, otherwise fall back to individual parameters
	const connectionConfig = process.env.DATABASE_URL 
		? {
			connectionString: process.env.DATABASE_URL,
			ssl: {
				rejectUnauthorized: false
			}
		}
		: {
			host: process.env.DB_HOST,
			port: process.env.DB_PORT,
			database: process.env.DB_NAME,
			user: process.env.DB_USER,
			password: process.env.DB_PASSWORD,
		};

	console.log("Database connection config:", {
		usingUrl: !!process.env.DATABASE_URL,
		host: connectionConfig.host || "from URL",
		database: connectionConfig.database || "from URL"
	});

	const pool = new Pool(connectionConfig);

	try {
		console.log("Setting up database...");
		
		// Test connection first
		console.log("Testing database connection...");
		const testResult = await pool.query('SELECT NOW() as current_time');
		console.log("Connection successful:", testResult.rows[0]);

		// Read and execute schema file
		console.log("Reading schema file...");
		const schemaPath = path.join(__dirname, "../sql/schema.sql");
		console.log("Schema file path:", schemaPath);
		
		const schemaSQL = fs.readFileSync(schemaPath, "utf8");
		console.log("Schema file size:", schemaSQL.length, "characters");
		console.log("First 200 characters of schema:", schemaSQL.substring(0, 200));
		
		console.log("Executing schema...");
		await pool.query(schemaSQL);
		console.log("Database schema created successfully");

		// Verify tables were created
		console.log("Verifying tables were created...");
		const tablesResult = await pool.query(`
			SELECT table_name 
			FROM information_schema.tables 
			WHERE table_schema = 'public' 
			ORDER BY table_name
		`);
		console.log("Created tables:", tablesResult.rows.map(r => r.table_name));

		console.log("Database setup completed successfully!");
	} catch (error) {
		console.error("Database setup failed!", error);
		console.error("Error details:", {
			name: error.name,
			message: error.message,
			code: error.code,
			detail: error.detail,
			hint: error.hint,
			position: error.position
		});
		process.exit(1);
	} finally {
		await pool.end();
	}
};



// Run setup if called directly
console.log("Script arguments:", process.argv);
console.log("import.meta.url:", import.meta.url);
console.log("Expected URL:", `file://${process.argv[1]}`);

// Simplified execution check
const isMainScript = import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || 
                    process.argv[1].endsWith('setup-database.js');

console.log("Is main script:", isMainScript);

if (isMainScript) {
	console.log("Starting database setup...");
	setupDatabase().catch(console.error);
} else {
	console.log("Script loaded as module");
}

export { setupDatabase };
