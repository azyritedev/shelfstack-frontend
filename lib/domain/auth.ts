export enum MemberRole {
    Patron = "Patron",
    Librarian = "Librarian",
    Administrator = "Administrator"
}

export interface Member {
    id: string,
    firstName: string,
    lastName: string,
    role: MemberRole
}