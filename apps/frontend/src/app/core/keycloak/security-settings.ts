/** The reader's second factor, and the credential Keycloak's `delete_credential` removes to turn it off. */
export interface SecuritySettings {
  two_factor: {
    enabled: boolean;
    factors: string[];
    credential: { id: string } | null;
  };
}
