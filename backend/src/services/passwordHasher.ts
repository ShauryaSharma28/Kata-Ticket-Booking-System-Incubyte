/** One-way password hashing, kept behind an interface so the algorithm can change. */
export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
