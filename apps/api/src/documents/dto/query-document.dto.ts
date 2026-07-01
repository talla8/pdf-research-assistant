import { IsString, MinLength } from 'class-validator';

export class QueryDocumentDto {
  @IsString()
  @MinLength(3)
  question!: string;
}
