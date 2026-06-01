// XJTLU Learning Mall Core — Moodle instance
export const MOODLE_BASE_URL = process.env.LM_BASE_URL ?? "https://core.xjtlu.edu.cn";
export const MOODLE_REST_ENDPOINT = `${MOODLE_BASE_URL}/webservice/rest/server.php`;
export const MOODLE_TOKEN_ENDPOINT = `${MOODLE_BASE_URL}/login/token.php`;
export const MOODLE_SERVICE = "moodle_mobile_app";
export const CHARACTER_LIMIT = 8000;
export const DEFAULT_LIMIT = 20;
