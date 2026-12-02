export type User = {
    id: number;
    name: string;
    email: string;
    account_type?: 'candidate' | 'employer';
    is_employer?: boolean;
    is_admin?: boolean;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};
