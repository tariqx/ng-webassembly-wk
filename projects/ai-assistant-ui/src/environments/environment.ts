// src/environments/environment.ts
export const environment = {
  production: false,
  modelName: process.env["NG_APP_MODEL_NAME"] || 'NONE'
};