import cron from 'node-cron';
import { SyncProductService } from './sync-product-service.ts';
import { SyncProductFactory } from './sync-product-factory.ts';
import { IProductRepository } from './repositories/IProduct-repository.ts';
import { DateService } from '../../shared/utils/date-service.ts';

export class ProductJob {

        private productRepository:IProductRepository;

        constructor(productRepository:IProductRepository){
            this.productRepository= productRepository;
        }

    async jobBatchProducts(configCron: string) {
                const dateService = new DateService();
        
        const dataSync = dateService.obterDataHoraAtual(); 

        let inExec = false
        console.log('[V] Tarefa de envio de Produtos agendada com sucesso.')

        cron.schedule(configCron, async () => {

        const service = await SyncProductFactory.createService();

            if (inExec) {
                console.log('[X] Tarefa de envio de produtos ainda em execução.')
                return
            }

            try {
                inExec = true
                console.log('[V] Executando tarefa de envio de Produtos...')

                await service.syncBatchProduct();

            } catch (e) {
                console.error('Erro no Job de Produtos:', e)
            } finally {
                inExec = false
                console.log('[V] Fim da tarefa de envio de Produtos.')
                await this.productRepository.updateTimestamps(dataSync)

            }
        })

    }

}