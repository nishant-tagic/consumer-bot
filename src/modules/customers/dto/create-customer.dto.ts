import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({ 
    description: 'Customer name', 
    minLength: 2, 
    maxLength: 64,
    example: 'John Doe' 
  })
  @IsString()
  @MinLength(2)
  @MaxLength(64)
  name!: string;

  @ApiProperty({ 
    description: 'Customer email address', 
    example: 'john.doe@example.com' 
  })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ 
    description: 'Customer phone number', 
    maxLength: 32,
    example: '+1234567890' 
  })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;
}
