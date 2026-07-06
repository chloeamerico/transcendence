import crypto from "crypto";

export function hashPassword(password: string): string {
    // Generate a unique random salt for each password.
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");

    // Store both values so the same salt can be reused during login checks.
    return `${salt}:${hash}`;
}

export function checkPassword(password: string, stored:string): boolean {
    // Stored password format: "salt:hash".
    const [salt, hash] = stored.split(":");
    if (!salt || !hash)
        return false;

    // Hash the candidate password with the stored salt and compare the result.
    const testHash = crypto.scryptSync(password, salt, 64).toString("hex");
    return hash === testHash;
}