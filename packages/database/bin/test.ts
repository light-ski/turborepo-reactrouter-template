#!/usr/bin/env tsx
import "./configure-database";

console.log("hello");
function main() {
  console.log(process.env);
}
main();

export {};
