import { isAxiosError } from "axios";
import { ApiClient } from "../../shared/api/api.ts";
import { delay } from "../../shared/utils/delay.ts";
import { type IProductRepository } from "./repositories/IProduct-repository.ts";
import { type IReponseCreatedProduct } from "./sync-product-service.ts";

     
     export class DeleteProduct{
        private api:ApiClient;
        private productRepository:IProductRepository
        
        constructor(api:ApiClient,productRepository:IProductRepository ){
            this.api = api;
            this.productRepository = productRepository;
        }
        /** COnsulta se o produto foi enviado e exlui do site */
        async deleteByCode (codigo:number){
            try {
                    const result = await this.api.api.get<IReponseCreatedProduct>(`/api/v1/products/${codigo}`);
                    await delay(300, `Verificação produto ${codigo}...`);
                    if(result.data.active){
                        await this.api.api.delete(`/api/v1/products/${result.data.externalId}`)
                        return { sucess:true, message: `[V] Produto ${codigo} excluido do site.`}
                    }
                } catch (error) { 
                        if(isAxiosError(error)){
                        console.log(error.response?.data);
                        }else{
                        console.log(error);
                        }
                  }
            } 

            /** Função para obter o produtos que nao era pra ser enviado e exclui se caso existir no site. */
            async deleteProductsNotSinced(){
                const dataVerifyProduct = await this.productRepository.getProductNotSend();
                const totalLength = dataVerifyProduct.length;   
                
                console.log(`[V] Encontrado ${totalLength} itens para verificar!`);
                    let processados=1;
                for(const product of  dataVerifyProduct){
                     if(product.ATIVO == 'N' || product.MARCA != 1  ){
                        console.log(`[!] Verificado ${processados} de ${totalLength}...`)
                            const response = await this.deleteByCode(product.CODIGO);
                        if(response && response.sucess){    
                            console.log(response);
                        }
                     }

                        processados++;
                    }

                console.log(`[V] Fim do script.`);
            }
    
    }

