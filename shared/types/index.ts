export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

export interface ApiError {
  message: string;
  status: number;
}
