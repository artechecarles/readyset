import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { DEMO_RESOURCES } from '../demo-data/demo-resources';
import { Resource } from '../models/resource';
import { MOCK_LATENCY_MS } from './booking-rules';

/** Read-only catalogue of resources (they are not edited in the app, so they are not persisted). */
@Injectable({ providedIn: 'root' })
export class ResourceService {
  private readonly resources: readonly Resource[] = DEMO_RESOURCES;

  /** GET /api/resources */
  getResources(): Observable<readonly Resource[]> {
    return of(this.resources).pipe(delay(MOCK_LATENCY_MS));
  }

  /** GET /api/resources/:id (synchronous here, as the catalogue is fixed). */
  findById(id: string): Resource | undefined {
    return this.resources.find((resource) => resource.id === id);
  }
}
