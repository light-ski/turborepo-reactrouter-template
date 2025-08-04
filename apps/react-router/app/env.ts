import "react-router";

declare module "react-router" {
  interface AppLoadContext {
    // add context properties here
  }
}

export {}; // necessary for TS to treat this as a module
