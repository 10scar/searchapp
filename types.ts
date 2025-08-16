export interface Review {
  course: string;
  semester: string;
  text: string;
  rating: string;
  grade: string;
  pros: string;
  cons: string;
  difficulty: string;
}

export interface Professor {
  id?: number;
  name: string;
  average_rating: string;
  grade_average: string;
  num_ratings: string;
  recommendation: string;
  comments: Review[];
}
