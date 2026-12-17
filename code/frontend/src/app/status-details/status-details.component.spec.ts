import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { StatusDetailsComponent } from './status-details.component';
import { DictService, ToolsService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { createDictServiceSpy, createToolsServiceSpy } from '../_testing/service-mocks';

describe('StatusDetailsComponent', () => {
  let component: StatusDetailsComponent;
  let fixture: ComponentFixture<StatusDetailsComponent>;
  let toolsServiceSpy: jasmine.SpyObj<ToolsService>;

  beforeEach(waitForAsync(() => {
    toolsServiceSpy = createToolsServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [StatusDetailsComponent],
      providers: [
        { provide: ToolsService, useValue: toolsServiceSpy },
        { provide: DictService, useValue: createDictServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should delegate getStatusIcon to ToolsService', () => {
    toolsServiceSpy.getStatusIcon.and.returnValue('fa fa-user');
    expect(component.getStatusIcon('CO')).toBe('fa fa-user');
    expect(toolsServiceSpy.getStatusIcon).toHaveBeenCalledWith('CO');
  });
});
