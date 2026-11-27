import cron from 'node-cron';
import { SyncProductFactory } from './sync-product-factory.ts';
import { type IProductRepository } from './repositories/IProduct-repository.ts';
import { DateService } from '../../shared/utils/date-service.ts';

export class ProductJob {

        private productRepository:IProductRepository;

        constructor(productRepository:IProductRepository){
            this.productRepository= productRepository;
        }

    async jobBatchProducts(configCron: string) {
                const dateService = new DateService();
        

        let inExec = false
        console.log('[V] Tarefa de envio de Produtos agendada com sucesso.')

        cron.schedule(configCron, async () => {
        const dataSync = dateService.obterDataHoraAtual(); 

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
                await this.productRepository.updateTimestamps(dataSync)
                inExec = false
                console.log('[V] Fim da tarefa de envio de Produtos.')

            }
        })

    }

}