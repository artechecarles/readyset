import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { DEMO_RESOURCES } from '../demo-data/demo-resources';
import { Resource } from '../models/resource';
import { MOCK_LATENCY_MS } from './booking-rules';

/** Read-only catalogue of resources (they are not edited in the app, so they are not persisted). */
@Injectable({ providedIn: 'root' })
export class ResourceService {
  private readonly resources: readonly Resource[] = DEMO_RESOURCES;

  getResources(): Observable<readonly Resource[]> {
    return of(this.resources).pipe(delay(MOCK_LATENCY_MS));
  }

  /** Synchronous lookup used internally by other services. */
  findById(id: string): Resource | undefined {
    return this.resources.find((resource) => resource.id === id);
  }
}
