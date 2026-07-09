import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';


@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // Proteger creacion solo Admin logueado
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }


  // Lectura publica USER y ADMIN
  @Get()
  findAll() {
    return this.productsService.findAll();
  }


  // Lectura publica
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }


  //Proteger edicion solo Admin logueado
  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateProductDto: UpdateProductDto) { // <-- ¡ACÁ! Te quedó "id: number" a secas, sin el ParseIntPipe
    return this.productsService.update(id, updateProductDto);
  }


  //Proteger borrado solo Admin logueado
  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}
