import test from 'node:test'
import { GetAcessToken } from '../../auth/domain/application/use-cases/get-access-token.ts';
import { AuthRepository } from '../../auth/domain/application/repository/auth-repository.ts';
import { conn2, database_api } from '../../../database/database-connection.ts';
import { ApiClient } from '../../../shared/api/api.ts';
import { type IReponseCreatedProduct } from '../sync-product-service.ts';

test("  Product request ", async ()=>{


      const API_BASE_URL = process.env.API_BASE_URL!;
            const getAcessToken = new GetAcessToken(
                API_BASE_URL ,
                new AuthRepository(conn2, database_api)
            )
         const clientId =process.env.API_CLIENT_ID!
         const clientSecret =process.env.API_CLIENT_SECRET!
    
         const token = await getAcessToken.getToken( clientId, clientSecret);
                
        const api = new ApiClient( API_BASE_URL, token);


       try {
            const result = await api.api.get<IReponseCreatedProduct>(`/api/v1/products/${5848}`);

            if(result.data.active){
                await api.api.delete(`/api/v1/products/${result.data.externalId}`)
            }
          } catch (error) { 
                console.log(error);
       }
});
