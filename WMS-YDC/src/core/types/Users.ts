export interface UserSlimDto {
  userID: number;
  personID: number;
  username: string;
  role: string;
  isActive: boolean;
}

export interface UserAddDto {
  personID: number;
  username: string;
  password: string;
  role: string;
  isActive: boolean;
}