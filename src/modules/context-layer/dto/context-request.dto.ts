import { IsString, IsOptional, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ContextRequestDto {
  @ApiProperty({
    description: 'Session ID for conversation tracking',
    example: 'session-123-456',
  })
  @IsString()
  sessionId!: string;

  @ApiProperty({
    description: 'User query or message',
    example: 'What is the status of my order?',
  })
  @IsString()
  query!: string;

  @ApiPropertyOptional({
    description: 'LLM provider to use',
    enum: ['gemini', 'openai'],
    default: 'gemini',
  })
  @IsOptional()
  @IsEnum(['gemini', 'openai'])
  llmProvider?: 'gemini' | 'openai';

  @ApiPropertyOptional({
    description: 'Temperature for LLM (0-1)',
    minimum: 0,
    maximum: 1,
    default: 0.7,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  temperature?: number;
}

