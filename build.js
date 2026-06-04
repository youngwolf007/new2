
const { execSync } = require("child_process");
const { existsSync, readFileSync, writeFileSync } = require("fs");
const  dotenv  = require("dotenv");
const pkg = require("./package.json");

const allowedEnvs = ["dev","qa", "test", "production"];


const args = process.argv.slice(2);

// detect environment
const envArg = args.find(arg => arg.startsWith("--env="));
const env = envArg.split("=")[1];

if (!allowedEnvs.includes(env)) {
  console.error(`Invalid environment: ${env}. Allowed values: ${allowedEnvs.join(", ")}`);
  process.exit(1);
}
console.log(`Building for environment: ${env}`);

// choose correct env file
const envFile = `.env.${env}`;
if (!existsSync(envFile)) {
  console.error(`Missing ${envFile}`);
  process.exit(1);
}

// load env file into process.env
dotenv.config({ path: envFile });

// copy correct web.config into public/ before build
const source = `config/web.${env}.config`;
if (!existsSync(source)) {
  console.error(`Missing ${source}`);
  process.exit(1);
}

execSync(`npx cpy ${source} public/ --rename web.config --flat`, {
  stdio: "inherit",
});
console.log(`Copied ${source} → public/web.config`);

// now run the build with cross-env
try {
  execSync(`npx cross-env NODE_ENV=${env} react-scripts build`, { stdio: "inherit" });
  console.log(`Build completed for ${env}, web.config is inside build/`);
} catch (err) {
  console.error("Build failed:", err.message);
  process.exit(1);
}

// apply %PUBLIC_URL% substitution to build/error.html after CRA copies it
const publicUrl = (pkg.homepage || "").replace(/\/$/, "");
const builtErrorHtml = "build/error.html";
const webConfig ="build/web.config";
if (existsSync(builtErrorHtml)) {
  const content = readFileSync(builtErrorHtml, "utf8").replace(/%PUBLIC_URL%/g, publicUrl);
  writeFileSync(builtErrorHtml, content, "utf8");
  console.log(`Processed ${builtErrorHtml} with PUBLIC_URL=${publicUrl}`);
}

if (existsSync(webConfig)) {
  const content = readFileSync(webConfig, "utf8").replace(/%PUBLIC_URL%/g, publicUrl);
  writeFileSync(webConfig, content, "utf8");
  console.log(`Processed ${webConfig} with PUBLIC_URL=${publicUrl}`);
}